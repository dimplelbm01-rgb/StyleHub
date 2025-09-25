import React, { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Package, Building, DollarSign, Settings, Search } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import { Product, Vendor, InventoryLocation } from "@shared/schema";
import { useRegional } from "@/contexts/regional-context";

const inventorySchema = z.object({
  productId: z.number().min(1, "Product is required"),
  variantId: z.number().optional(),
  vendorId: z.number().min(1, "Vendor is required"),
  locationId: z.number().min(1, "Location is required"),
  currentStock: z.number().min(0, "Current stock must be non-negative"),
  reservedStock: z.number().min(0, "Reserved stock must be non-negative").default(0),
  minimumStock: z.number().min(0, "Minimum stock must be non-negative").default(0),
  maximumStock: z.number().min(0, "Maximum stock must be non-negative").optional(),
  reorderPoint: z.number().min(0, "Reorder point must be non-negative").default(0),
  unitCost: z.number().min(0, "Unit cost must be non-negative").optional(),
  supplierName: z.string().optional(),
  supplierSku: z.string().optional(),
});

type InventoryForm = z.infer<typeof inventorySchema>;

interface AddEditInventoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inventoryId?: number | null;
  onSuccess?: () => void;
}

interface ProductWithVendor extends Product {
  vendor: Vendor;
}

export const AddEditInventoryModal: React.FC<AddEditInventoryModalProps> = ({
  open,
  onOpenChange,
  inventoryId,
  onSuccess,
}) => {
  const [selectedVendor, setSelectedVendor] = useState<number | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [autoCalculateAvailable, setAutoCalculateAvailable] = useState(true);

  const isEditing = !!inventoryId;

  const form = useForm<InventoryForm>({
    resolver: zodResolver(inventorySchema),
    defaultValues: {
      currentStock: 0,
      reservedStock: 0,
      minimumStock: 0,
      reorderPoint: 0,
    },
  });

  const { formatCurrency } = useRegional();

  // Watch values for calculations
  const watchedCurrentStock = form.watch("currentStock");
  const watchedReservedStock = form.watch("reservedStock");
  const watchedVendorId = form.watch("vendorId");

  // Calculate available stock
  const availableStock = watchedCurrentStock - watchedReservedStock;

  // Fetch existing inventory data for editing
  const { data: existingInventory } = useQuery({
    queryKey: ["/api/admin/inventory", inventoryId],
    queryFn: async () => {
      if (!inventoryId) return null;
      const response = await fetch(`/api/admin/inventory/${inventoryId}`);
      if (!response.ok) throw new Error("Failed to fetch inventory");
      return response.json();
    },
    enabled: !!inventoryId && open,
  });

  // Fetch vendors
  const { data: vendors } = useQuery({
    queryKey: ["/api/vendors"],
    queryFn: () => fetch("/api/vendors").then(res => res.json()) as Promise<Vendor[]>,
  });

  // Fetch products (filter by vendor if selected)
  const { data: products } = useQuery({
    queryKey: ["/api/products", selectedVendor, productSearch],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedVendor) params.append("vendorId", selectedVendor.toString());
      if (productSearch) params.append("search", productSearch);

      const response = await fetch(`/api/products?${params}`);
      if (!response.ok) throw new Error("Failed to fetch products");
      return response.json() as Promise<ProductWithVendor[]>;
    },
  });

  // Fetch inventory locations for selected vendor
  const { data: locations } = useQuery({
    queryKey: ["/api/admin/inventory-locations", watchedVendorId],
    queryFn: async () => {
      if (!watchedVendorId) return [];
      const response = await fetch(`/api/admin/inventory-locations?vendorId=${watchedVendorId}`);
      if (!response.ok) throw new Error("Failed to fetch locations");
      return response.json() as Promise<InventoryLocation[]>;
    },
    enabled: !!watchedVendorId,
  });

  // Set form values when editing
  useEffect(() => {
    if (existingInventory && open) {
      form.reset({
        productId: existingInventory.productId,
        variantId: existingInventory.variantId,
        vendorId: existingInventory.vendorId,
        locationId: existingInventory.locationId,
        currentStock: existingInventory.currentStock,
        reservedStock: existingInventory.reservedStock,
        minimumStock: existingInventory.minimumStock,
        maximumStock: existingInventory.maximumStock,
        reorderPoint: existingInventory.reorderPoint,
        unitCost: existingInventory.unitCost,
        supplierName: existingInventory.supplierName,
        supplierSku: existingInventory.supplierSku,
      });
      setSelectedVendor(existingInventory.vendorId);
    }
  }, [existingInventory, form, open]);

  // Update selected vendor when vendor field changes
  useEffect(() => {
    if (watchedVendorId) {
      setSelectedVendor(watchedVendorId);
    }
  }, [watchedVendorId]);

  // Save inventory mutation
  const saveInventoryMutation = useMutation({
    mutationFn: async (data: InventoryForm) => {
      const payload = {
        ...data,
        availableStock: data.currentStock - data.reservedStock,
      };

      if (isEditing) {
        return apiRequest("PUT", `/api/admin/inventory/${inventoryId}`, payload);
      } else {
        return apiRequest("POST", "/api/admin/inventory", payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/inventory"] });
      toast({
        title: "Success",
        description: `Inventory ${isEditing ? "updated" : "created"} successfully`,
      });
      form.reset();
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to ${isEditing ? "update" : "create"} inventory`,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InventoryForm) => {
    saveInventoryMutation.mutate(data);
  };

  const generateSKU = () => {
    const selectedProduct = products?.find(p => p.id === form.getValues("productId"));
    const selectedVendorData = vendors?.find(v => v.id === form.getValues("vendorId"));

    if (selectedProduct && selectedVendorData) {
      const vendorPrefix = selectedVendorData.name.substring(0, 3).toUpperCase();
      const productCode = selectedProduct.name.substring(0, 3).toUpperCase();
      const timestamp = Date.now().toString().slice(-4);
      const generatedSKU = `${vendorPrefix}-${productCode}-${timestamp}`;

      form.setValue("supplierSku", generatedSKU);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            {isEditing ? "Edit Inventory" : "Add New Inventory"}
          </DialogTitle>
          <DialogDescription>
            {isEditing ? "Update inventory details and stock levels" : "Create a new inventory entry for multi-vendor management"}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="product" className="flex-1 overflow-hidden">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="product" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Product Info
            </TabsTrigger>
            <TabsTrigger value="stock" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Stock Details
            </TabsTrigger>
            <TabsTrigger value="location" className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              Location & Supplier
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Vendor Settings
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto mt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <TabsContent value="product" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Product Selection</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <FormField
                        control={form.control}
                        name="vendorId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Vendor *</FormLabel>
                            <Select 
                              onValueChange={(value) => {
                                field.onChange(parseInt(value));
                                form.setValue("productId", 0); // Reset product selection
                                form.setValue("locationId", 0); // Reset location selection
                              }} 
                              value={field.value?.toString()}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select vendor" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {vendors?.filter(vendor => vendor.id && vendor.id.toString().trim() !== '').map((vendor) => (
                                  <SelectItem key={vendor.id} value={vendor.id.toString()}>
                                    <div className="flex items-center gap-2">
                                      {vendor.logo && (
                                        <img src={vendor.logo} alt="" className="w-5 h-5 rounded" />
                                      )}
                                      {vendor.name}
                                      <Badge variant="outline">{vendor.status}</Badge>
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="space-y-2">
                        <FormLabel>Product Search</FormLabel>
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="Search products..."
                            value={productSearch}
                            onChange={(e) => setProductSearch(e.target.value)}
                            className="pl-10"
                            disabled={!selectedVendor}
                          />
                        </div>
                      </div>

                      <FormField
                        control={form.control}
                        name="productId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Product *</FormLabel>
                            <Select 
                              onValueChange={(value) => field.onChange(parseInt(value))} 
                              value={field.value?.toString()}
                              disabled={!selectedVendor}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select product" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {products?.filter(product => product.id && product.id.toString().trim() !== '').map((product) => (
                                  <SelectItem key={product.id} value={product.id.toString()}>
                                    <div className="flex items-center gap-2">
                                      {product.images && product.images.length > 0 && (
                                        <img 
                                          src={product.images[0]} 
                                          alt="" 
                                          className="w-8 h-8 object-cover rounded" 
                                        />
                                      )}
                                      <div>
                                        <div className="font-medium">{product.name}</div>
                                        <div className="text-xs text-muted-foreground">
                                          SKU: {product.sku || "N/A"} | {formatCurrency(product.price)}
                                        </div>
                                      </div>
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                            {!selectedVendor && (
                              <FormDescription>
                                Please select a vendor first to see available products
                              </FormDescription>
                            )}
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="stock" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Stock Levels</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="currentStock"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Current Stock *</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  min="0"
                                  {...field}
                                  onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="reservedStock"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Reserved Stock</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  min="0"
                                  {...field}
                                  onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                />
                              </FormControl>
                              <FormDescription>Stock reserved for pending orders</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="p-4 bg-blue-50 rounded-md">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">Available Stock:</span>
                          <span className={`text-lg font-bold ${
                            availableStock < 0 ? 'text-red-600' : 'text-green-600'
                          }`}>
                            {availableStock}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Current Stock - Reserved Stock = Available Stock
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormField
                          control={form.control}
                          name="minimumStock"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Minimum Stock Threshold</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  min="0"
                                  {...field}
                                  onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                />
                              </FormControl>
                              <FormDescription>Triggers low stock alerts</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="maximumStock"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Maximum Stock (Optional)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  min="0"
                                  {...field}
                                  onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                                />
                              </FormControl>
                              <FormDescription>Maximum stock capacity</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="reorderPoint"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Reorder Point</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  min="0"
                                  {...field}
                                  onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                />
                              </FormControl>
                              <FormDescription>When to reorder stock</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="unitCost"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Unit Cost (Optional)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="0.00"
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                              />
                            </FormControl>
                            <FormDescription>Cost per unit for profit calculations</FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="location" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Location & Supplier Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <FormField
                        control={form.control}
                        name="locationId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Storage Location *</FormLabel>
                            <Select 
                              onValueChange={(value) => field.onChange(parseInt(value))} 
                              value={field.value?.toString()}
                              disabled={!watchedVendorId}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select location" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {locations?.filter(location => location.id && location.id.toString().trim() !== '').map((location) => (
                                  <SelectItem key={location.id} value={location.id.toString()}>
                                    <div>
                                      <div className="font-medium">{location.name}</div>
                                      <div className="text-xs text-muted-foreground">
                                        {location.type} • {location.city}, {location.state}
                                      </div>
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                            {!watchedVendorId && (
                              <FormDescription>
                                Please select a vendor first to see available locations
                              </FormDescription>
                            )}
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="supplierName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Supplier Name (Optional)</FormLabel>
                              <FormControl>
                                <Input placeholder="Supplier or manufacturer name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="supplierSku"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Supplier SKU (Optional)</FormLabel>
                              <div className="flex gap-2">
                                <FormControl>
                                  <Input placeholder="Supplier's product code" {...field} />
                                </FormControl>
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={generateSKU}
                                  disabled={!form.getValues("productId") || !form.getValues("vendorId")}
                                >
                                  Generate
                                </Button>
                              </div>
                              <FormDescription>
                                Auto-generate based on vendor and product selection
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="settings" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Vendor-Specific Settings</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="p-4 bg-gray-50 rounded-md">
                        <h4 className="font-medium mb-2">Approval Status</h4>
                        <p className="text-sm text-muted-foreground mb-3">
                          This inventory entry will require admin approval before being visible to customers.
                        </p>
                        <Badge variant="secondary">Pending Approval</Badge>
                      </div>

                      <div className="p-4 bg-gray-50 rounded-md">
                        <h4 className="font-medium mb-2">Commission Structure</h4>
                        <p className="text-sm text-muted-foreground">
                          Commission rates are managed at the vendor level. Current vendor commission: 
                          <span className="font-medium ml-1">
                            {vendors?.find(v => v.id === watchedVendorId)?.commissionRate || 0}%
                          </span>
                        </p>
                      </div>

                      <div className="p-4 bg-blue-50 rounded-md">
                        <h4 className="font-medium mb-2">Revenue Projection</h4>
                        {watchedCurrentStock > 0 && form.getValues("unitCost") && (
                          <div className="text-sm space-y-1">
                            <div>Total Stock Value: {formatCurrency(watchedCurrentStock * (form.getValues("unitCost") || 0))}</div>
                            <div>Projected Commission: {formatCurrency(
                              watchedCurrentStock * 
                              (form.getValues("unitCost") || 0) * 
                              ((vendors?.find(v => v.id === watchedVendorId)?.commissionRate || 0) / 100)
                            )}</div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <div className="flex justify-end gap-3 pt-6 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onOpenChange(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={saveInventoryMutation.isPending}
                  >
                    {saveInventoryMutation.isPending 
                      ? (isEditing ? "Updating..." : "Creating...") 
                      : (isEditing ? "Update Inventory" : "Create Inventory")
                    }
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};