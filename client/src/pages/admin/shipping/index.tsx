import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

import { 
  Truck, 
  Package, 
  Globe, 
  Settings, 
  Plus, 
  Edit, 
  Trash2, 
  MapPin,
  Calculator,
  BarChart3
} from "lucide-react";

interface ShippingCarrier {
  id: number;
  name: string;
  code: string;
  trackingUrlTemplate: string;
  logo: string;
  isActive: boolean;
  supportedServices: string[];
}

interface ShippingMethod {
  id: number;
  carrierId: number;
  name: string;
  code: string;
  description: string;
  estimatedDays: number;
  minDays: number;
  maxDays: number;
  baseCost: number;
  costPerKg: number;
  freeShippingThreshold: number;
  maxWeight: number;
  isActive: boolean;
  carrier?: ShippingCarrier;
}

interface ShippingZone {
  id: number;
  name: string;
  countries: string[];
  states: string[];
  isActive: boolean;
}

const AdminShipping: React.FC = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [isCarrierDialogOpen, setIsCarrierDialogOpen] = useState(false);
  const [isMethodDialogOpen, setIsMethodDialogOpen] = useState(false);
  const [isZoneDialogOpen, setIsZoneDialogOpen] = useState(false);
  const [editingCarrier, setEditingCarrier] = useState<ShippingCarrier | null>(null);
  const [editingMethod, setEditingMethod] = useState<ShippingMethod | null>(null);
  const [editingZone, setEditingZone] = useState<ShippingZone | null>(null);

  // Fetch shipping data
  const { data: carriers = [] } = useQuery({
    queryKey: ["/api/admin/shipping/carriers"],
  });

  const { data: methods = [] } = useQuery({
    queryKey: ["/api/admin/shipping/methods"],
  });

  const { data: zones = [] } = useQuery({
    queryKey: ["/api/admin/shipping/zones"],
  });

  const { data: shippingStats } = useQuery({
    queryKey: ["/api/admin/shipping/stats"],
  });

  // Mutations
  const createCarrierMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/admin/shipping/carriers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create carrier");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Carrier created successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/shipping/carriers"] });
      setIsCarrierDialogOpen(false);
      setEditingCarrier(null);
    },
  });

  const updateCarrierMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const response = await fetch(`/api/admin/shipping/carriers/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update carrier");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Carrier updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/shipping/carriers"] });
      setIsCarrierDialogOpen(false);
      setEditingCarrier(null);
    },
  });

  const createMethodMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/admin/shipping/methods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create method");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Shipping method created successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/shipping/methods"] });
      setIsMethodDialogOpen(false);
      setEditingMethod(null);
    },
  });

  const handleCarrierSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name"),
      code: formData.get("code"),
      trackingUrlTemplate: formData.get("trackingUrlTemplate"),
      isActive: formData.get("isActive") === "on",
      supportedServices: (formData.get("supportedServices") as string)?.split(",").map(s => s.trim()) || [],
    };

    if (editingCarrier) {
      updateCarrierMutation.mutate({ id: editingCarrier.id, data });
    } else {
      createCarrierMutation.mutate(data);
    }
  };

  const handleMethodSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      carrierId: parseInt(formData.get("carrierId") as string),
      name: formData.get("name"),
      code: formData.get("code"),
      description: formData.get("description"),
      estimatedDays: parseInt(formData.get("estimatedDays") as string),
      minDays: parseInt(formData.get("minDays") as string),
      maxDays: parseInt(formData.get("maxDays") as string),
      baseCost: parseFloat(formData.get("baseCost") as string),
      costPerKg: parseFloat(formData.get("costPerKg") as string),
      freeShippingThreshold: parseFloat(formData.get("freeShippingThreshold") as string),
      maxWeight: parseFloat(formData.get("maxWeight") as string),
      isActive: formData.get("isActive") === "on",
    };

    createMethodMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Shipping Management</h1>
          <p className="text-gray-600 mt-1">Configure carriers, methods, zones, and shipping rules</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setIsCarrierDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Carrier
          </Button>
          <Button onClick={() => setIsMethodDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Method
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="carriers">Carriers</TabsTrigger>
          <TabsTrigger value="methods">Methods</TabsTrigger>
          <TabsTrigger value="zones">Zones</TabsTrigger>
          <TabsTrigger value="rules">Rules</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Overview Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Active Carriers</p>
                    <p className="text-2xl font-bold">{carriers.filter((c: any) => c.isActive).length}</p>
                  </div>
                  <Truck className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Shipping Methods</p>
                    <p className="text-2xl font-bold">{methods.filter((m: any) => m.isActive).length}</p>
                  </div>
                  <Package className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Shipping Zones</p>
                    <p className="text-2xl font-bold">{zones.filter((z: any) => z.isActive).length}</p>
                  </div>
                  <Globe className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Shipments</p>
                    <p className="text-2xl font-bold">{shippingStats?.totalShipments || 0}</p>
                  </div>
                  <BarChart3 className="h-8 w-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Setup Guide */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Setup Guide</CardTitle>
              <CardDescription>Get started with shipping configuration</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border rounded-lg">
                  <h3 className="font-semibold mb-2">1. Configure Carriers</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Add shipping carriers like FedEx, UPS, DHL with their tracking URLs and supported services.
                  </p>
                  <Button size="sm" onClick={() => setActiveTab("carriers")}>
                    Manage Carriers
                  </Button>
                </div>
                <div className="p-4 border rounded-lg">
                  <h3 className="font-semibold mb-2">2. Setup Methods</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Define shipping methods with pricing, delivery times, and weight restrictions.
                  </p>
                  <Button size="sm" onClick={() => setActiveTab("methods")}>
                    Manage Methods
                  </Button>
                </div>
                <div className="p-4 border rounded-lg">
                  <h3 className="font-semibold mb-2">3. Create Zones</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Group countries/regions into shipping zones with specific pricing rules.
                  </p>
                  <Button size="sm" onClick={() => setActiveTab("zones")}>
                    Manage Zones
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="carriers" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Shipping Carriers</CardTitle>
              <CardDescription>Manage shipping carriers and their configurations</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Services</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {carriers.map((carrier: any) => (
                        <TableRow key={carrier.id}>
                          <TableCell className="font-medium">{carrier.name}</TableCell>
                          <TableCell>{carrier.code}</TableCell>
                          <TableCell>
                            <div className="flex gap-1 flex-wrap">
                              {carrier.supportedServices?.map((service: string) => (
                                <Badge key={service} variant="secondary" className="text-xs">
                                  {service}
                                </Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={carrier.isActive ? "default" : "secondary"}>
                              {carrier.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setEditingCarrier(carrier);
                                  setIsCarrierDialogOpen(true);
                                }}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="methods" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Shipping Methods</CardTitle>
                  <CardDescription>Configure shipping methods with pricing and delivery times</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Method</TableHead>
                        <TableHead>Carrier</TableHead>
                        <TableHead>Delivery Time</TableHead>
                        <TableHead>Base Cost</TableHead>
                        <TableHead>Free Shipping</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {methods.map((method: any) => (
                        <TableRow key={method.id}>
                          <TableCell className="font-medium">{method.name}</TableCell>
                          <TableCell>{method.carrier?.name || "N/A"}</TableCell>
                          <TableCell>{method.estimatedDays} days</TableCell>
                          <TableCell>${method.baseCost}</TableCell>
                          <TableCell>
                            {method.freeShippingThreshold ? `$${method.freeShippingThreshold}+` : "None"}
                          </TableCell>
                          <TableCell>
                            <Badge variant={method.isActive ? "default" : "secondary"}>
                              {method.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditingMethod(method);
                                setIsMethodDialogOpen(true);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="zones" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Shipping Zones</CardTitle>
                  <CardDescription>Define geographical zones for shipping calculations</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Zone Name</TableHead>
                        <TableHead>Countries</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {zones.map((zone: any) => (
                        <TableRow key={zone.id}>
                          <TableCell className="font-medium">{zone.name}</TableCell>
                          <TableCell>
                            <div className="flex gap-1 flex-wrap">
                              {zone.countries?.slice(0, 3).map((country: string) => (
                                <Badge key={country} variant="outline" className="text-xs">
                                  {country}
                                </Badge>
                              ))}
                              {zone.countries?.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{zone.countries.length - 3} more
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={zone.isActive ? "default" : "secondary"}>
                              {zone.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button size="sm" variant="outline">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="rules" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Shipping Rules</CardTitle>
                  <CardDescription>Create automated rules for shipping calculations</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Calculator className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Advanced Shipping Rules</h3>
                    <p className="text-gray-600 mb-4">
                      Create conditional rules for automatic shipping calculations based on weight, price, location, and more.
                    </p>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Rule
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Carrier Dialog */}
          <Dialog open={isCarrierDialogOpen} onOpenChange={setIsCarrierDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingCarrier ? "Edit Carrier" : "Add New Carrier"}
                </DialogTitle>
                <DialogDescription>
                  Configure shipping carrier details and supported services
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCarrierSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Carrier Name</Label>
                  <Input
                    id="name"
                    name="name"
                    defaultValue={editingCarrier?.name}
                    placeholder="e.g., FedEx, UPS, DHL"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="code">Carrier Code</Label>
                  <Input
                    id="code"
                    name="code"
                    defaultValue={editingCarrier?.code}
                    placeholder="e.g., fedex, ups, dhl"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="trackingUrlTemplate">Tracking URL Template</Label>
                  <Input
                    id="trackingUrlTemplate"
                    name="trackingUrlTemplate"
                    defaultValue={editingCarrier?.trackingUrlTemplate}
                    placeholder="https://tracking.carrier.com/{tracking_number}"
                  />
                </div>
                <div>
                  <Label htmlFor="supportedServices">Supported Services (comma-separated)</Label>
                  <Input
                    id="supportedServices"
                    name="supportedServices"
                    defaultValue={editingCarrier?.supportedServices?.join(", ")}
                    placeholder="standard, express, overnight"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isActive"
                    name="isActive"
                    defaultChecked={editingCarrier?.isActive ?? true}
                  />
                  <Label htmlFor="isActive">Active</Label>
                </div>
                <div className="flex gap-2 pt-4">
                  <Button type="submit" disabled={createCarrierMutation.isPending || updateCarrierMutation.isPending}>
                    {editingCarrier ? "Update" : "Create"} Carrier
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setIsCarrierDialogOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          {/* Method Dialog */}
          <Dialog open={isMethodDialogOpen} onOpenChange={setIsMethodDialogOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingMethod ? "Edit Shipping Method" : "Add New Shipping Method"}
                </DialogTitle>
                <DialogDescription>
                  Configure shipping method with pricing and delivery parameters
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleMethodSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="carrierId">Carrier</Label>
                    <Select name="carrierId" defaultValue={editingMethod?.carrierId?.toString()} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select carrier" />
                      </SelectTrigger>
                      <SelectContent>
                        {carriers.map((carrier: any) => (
                          <SelectItem key={carrier.id} value={carrier.id.toString()}>
                            {carrier.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="name">Method Name</Label>
                    <Input
                      id="name"
                      name="name"
                      defaultValue={editingMethod?.name}
                      placeholder="e.g., Standard Delivery"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="code">Method Code</Label>
                    <Input
                      id="code"
                      name="code"
                      defaultValue={editingMethod?.code}
                      placeholder="e.g., standard"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="estimatedDays">Estimated Days</Label>
                    <Input
                      id="estimatedDays"
                      name="estimatedDays"
                      type="number"
                      defaultValue={editingMethod?.estimatedDays}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    name="description"
                    defaultValue={editingMethod?.description}
                    placeholder="Brief description of the shipping method"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="minDays">Min Days</Label>
                    <Input
                      id="minDays"
                      name="minDays"
                      type="number"
                      defaultValue={editingMethod?.minDays}
                    />
                  </div>
                  <div>
                    <Label htmlFor="maxDays">Max Days</Label>
                    <Input
                      id="maxDays"
                      name="maxDays"
                      type="number"
                      defaultValue={editingMethod?.maxDays}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="baseCost">Base Cost ($)</Label>
                    <Input
                      id="baseCost"
                      name="baseCost"
                      type="number"
                      step="0.01"
                      defaultValue={editingMethod?.baseCost}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="costPerKg">Cost per KG ($)</Label>
                    <Input
                      id="costPerKg"
                      name="costPerKg"
                      type="number"
                      step="0.01"
                      defaultValue={editingMethod?.costPerKg}
                    />
                  </div>
                  <div>
                    <Label htmlFor="maxWeight">Max Weight (KG)</Label>
                    <Input
                      id="maxWeight"
                      name="maxWeight"
                      type="number"
                      step="0.1"
                      defaultValue={editingMethod?.maxWeight}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="freeShippingThreshold">Free Shipping Threshold ($)</Label>
                  <Input
                    id="freeShippingThreshold"
                    name="freeShippingThreshold"
                    type="number"
                    step="0.01"
                    defaultValue={editingMethod?.freeShippingThreshold}
                    placeholder="Minimum order value for free shipping"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isActive"
                    name="isActive"
                    defaultChecked={editingMethod?.isActive ?? true}
                  />
                  <Label htmlFor="isActive">Active</Label>
                </div>
                <div className="flex gap-2 pt-4">
                  <Button type="submit" disabled={createMethodMutation.isPending}>
                    {editingMethod ? "Update" : "Create"} Method
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setIsMethodDialogOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
    </div>
  );
};

export default AdminShipping;