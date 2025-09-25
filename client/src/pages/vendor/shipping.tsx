import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import {
  Truck,
  Package,
  Clock,
  CheckCircle,
  AlertCircle,
  Edit3,
  Eye,
  Search,
  Filter,
  Download,
  Loader2,
} from "lucide-react";
import VendorLayout from "./layout";
import { format } from "date-fns";

interface Shipment {
  id: number;
  orderId: number;
  trackingNumber: string;
  status: string;
  shippingCost: number;
  weight: number;
  shippedAt: string;
  estimatedDeliveryAt: string;
  deliveredAt: string;
  createdAt: string;
  carrier: {
    name: string;
    code: string;
  };
  method: {
    name: string;
    estimatedDays: number;
  };
}

interface ShippingCarrier {
  id: number;
  name: string;
  code: string;
  trackingUrlTemplate: string;
  isActive: boolean;
}

interface ShippingMethod {
  id: number;
  carrierId: number;
  name: string;
  code: string;
  description: string;
  estimatedDays: number;
  baseCost: number;
  isActive: boolean;
}

const updateShipmentSchema = z.object({
  trackingNumber: z.string().min(1, "Tracking number is required"),
  status: z.string().min(1, "Status is required"),
  notes: z.string().optional(),
  carrierId: z.number().optional(),
  methodId: z.number().optional(),
  shippedAt: z.string().optional(),
});

const generateTrackingSchema = z.object({
  carrierId: z.number().min(1, "Carrier is required"),
  methodId: z.number().min(1, "Shipping method is required"),
  weight: z.number().min(0.1, "Weight must be at least 0.1 kg"),
  shippingCost: z.number().min(0, "Shipping cost must be non-negative"),
  notes: z.string().optional(),
});

export default function VendorShipping() {
  const [selectedTab, setSelectedTab] = useState("orders");
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(
    null,
  );
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch vendor shipments
  const { data: shipments = [], isLoading: shipmentsLoading } = useQuery({
    queryKey: ["/api/vendor/shipping/orders", filterStatus, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filterStatus !== "all") params.set("status", filterStatus);
      if (searchQuery) params.set("search", searchQuery);

      const response = await fetch(`/api/vendor/shipping/orders?${params}`);
      if (!response.ok) throw new Error("Failed to fetch shipments");
      return response.json();
    },
  });

  // Fetch carriers
  const { data: carriers = [] } = useQuery({
    queryKey: ["/api/admin/shipping/carriers"],
    queryFn: async () => {
      const response = await fetch("/api/admin/shipping/carriers");
      if (!response.ok) throw new Error("Failed to fetch carriers");
      return response.json();
    },
  });

  // Fetch methods
  const { data: methods = [] } = useQuery({
    queryKey: ["/api/admin/shipping/methods"],
    queryFn: async () => {
      const response = await fetch("/api/admin/shipping/methods");
      if (!response.ok) throw new Error("Failed to fetch methods");
      return response.json();
    },
  });

  // Generate tracking number mutation
  const generateTrackingMutation = useMutation({
    mutationFn: async ({
      shipmentId,
      data,
    }: {
      shipmentId: number;
      data: any;
    }) => {
      const response = await fetch(
        `/api/vendor/shipments/${shipmentId}/generate-tracking`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
      );
      if (!response.ok) throw new Error("Failed to generate tracking number");
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["/api/vendor/shipping/orders"],
      });
      toast({
        title: "Success",
        description: `Tracking number generated: ${data.trackingNumber}`,
      });
      setIsUpdateDialogOpen(false);
      setSelectedShipment(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate tracking number",
        variant: "destructive",
      });
    },
  });

  // Update shipment mutation
  const updateShipmentMutation = useMutation({
    mutationFn: async ({ orderId, data }: { orderId: number; data: any }) => {
      const response = await fetch(`/api/vendor/orders/${orderId}/shipping`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update shipment");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/vendor/shipping/orders"],
      });
      toast({
        title: "Success",
        description: "Shipment updated successfully",
      });
      setIsUpdateDialogOpen(false);
      setSelectedShipment(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update shipment",
        variant: "destructive",
      });
    },
  });

  const form = useForm<z.infer<typeof updateShipmentSchema>>({
    resolver: zodResolver(updateShipmentSchema),
    defaultValues: {
      trackingNumber: "",
      status: "",
      notes: "",
    },
  });

  const onSubmit = (data: z.infer<typeof updateShipmentSchema>) => {
    if (!selectedShipment) return;

    updateShipmentMutation.mutate({
      orderId: selectedShipment.orderId,
      data,
    });
  };

  useEffect(() => {
    if (selectedShipment) {
      form.reset({
        trackingNumber: selectedShipment.trackingNumber || "",
        status: selectedShipment.status || "",
        notes: "",
        carrierId: selectedShipment.carrier
          ? carriers.find(
              (c: ShippingCarrier) => c.name === selectedShipment.carrier.name,
            )?.id
          : undefined,
        methodId: selectedShipment.method
          ? methods.find(
              (m: ShippingMethod) => m.name === selectedShipment.method.name,
            )?.id
          : undefined,
      });
    }
  }, [selectedShipment, form, carriers, methods]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "shipped":
        return <Truck className="h-4 w-4 text-blue-500" />;
      case "delivered":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "cancelled":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Package className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<
      string,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      pending: "outline",
      shipped: "default",
      delivered: "secondary",
      cancelled: "destructive",
    };

    return (
      <Badge
        variant={variants[status] || "outline"}
        className="flex items-center gap-1"
      >
        {getStatusIcon(status)}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const filteredShipments = shipments.filter((shipment: Shipment) => {
    const matchesStatus =
      filterStatus === "all" || shipment.status === filterStatus;
    const matchesSearch =
      !searchQuery ||
      shipment.trackingNumber
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      shipment.orderId.toString().includes(searchQuery);
    return matchesStatus && matchesSearch;
  });

  return (
    <VendorLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Shipping Management</h1>
            <p className="text-gray-600 mt-2">
              Manage your orders shipping and tracking
            </p>
          </div>
          <Button variant="outline" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
        </div>

        <Tabs
          value={selectedTab}
          onValueChange={setSelectedTab}
          className="space-y-6"
        >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="orders">Shipping Orders</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="orders" className="space-y-6">
              {/* Filters */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Filters</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                      <Label htmlFor="search">Search</Label>
                      <div className="relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="search"
                          placeholder="Search by tracking number or order ID..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                    <div className="w-full md:w-48">
                      <Label htmlFor="status">Status</Label>
                      <Select
                        value={filterStatus}
                        onValueChange={setFilterStatus}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="All statuses" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Statuses</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="shipped">Shipped</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Shipments Table */}
              <Card>
                <CardHeader>
                  <CardTitle>Shipping Orders</CardTitle>
                  <CardDescription>
                    {filteredShipments.length} of {shipments.length} orders
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {shipmentsLoading ? (
                    <div className="flex justify-center items-center h-32">
                      <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order ID</TableHead>
                          <TableHead>Tracking Number</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Carrier</TableHead>
                          <TableHead>Method</TableHead>
                          <TableHead>Weight</TableHead>
                          <TableHead>Cost</TableHead>
                          <TableHead>Shipped Date</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredShipments.map((shipment: Shipment) => (
                          <TableRow key={shipment.id}>
                            <TableCell className="font-medium">
                              #{shipment.orderId}
                            </TableCell>
                            <TableCell>
                              <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                                {shipment.trackingNumber || "Not assigned"}
                              </code>
                            </TableCell>
                            <TableCell>
                              {getStatusBadge(shipment.status)}
                            </TableCell>
                            <TableCell>
                              {shipment.carrier?.name || "Not assigned"}
                            </TableCell>
                            <TableCell>
                              {shipment.method?.name || "Not assigned"}
                            </TableCell>
                            <TableCell>
                              {shipment.weight ? `${shipment.weight}kg` : "N/A"}
                            </TableCell>
                            <TableCell>
                              ${shipment.shippingCost?.toFixed(2) || "0.00"}
                            </TableCell>
                            <TableCell>
                              {shipment.shippedAt
                                ? format(
                                    new Date(shipment.shippedAt),
                                    "MMM dd, yyyy",
                                  )
                                : "Not shipped"}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedShipment(shipment);
                                    setIsUpdateDialogOpen(true);
                                  }}
                                >
                                  <Edit3 className="h-4 w-4" />
                                </Button>
                                <Button variant="outline" size="sm">
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Total Shipments
                    </CardTitle>
                    <Package className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{shipments.length}</div>
                    <p className="text-xs text-muted-foreground">
                      All time shipments
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Pending
                    </CardTitle>
                    <Clock className="h-4 w-4 text-yellow-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {
                        shipments.filter(
                          (s: Shipment) => s.status === "pending",
                        ).length
                      }
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Awaiting shipment
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Shipped
                    </CardTitle>
                    <Truck className="h-4 w-4 text-blue-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {
                        shipments.filter(
                          (s: Shipment) => s.status === "shipped",
                        ).length
                      }
                    </div>
                    <p className="text-xs text-muted-foreground">In transit</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      Delivered
                    </CardTitle>
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {
                        shipments.filter(
                          (s: Shipment) => s.status === "delivered",
                        ).length
                      }
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Successfully delivered
                    </p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Update Shipment Dialog */}
            <Dialog
              open={isUpdateDialogOpen}
              onOpenChange={setIsUpdateDialogOpen}
            >
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Update Shipment</DialogTitle>
                  <DialogDescription>
                    Update tracking information for Order #
                    {selectedShipment?.orderId}
                  </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4"
                  >
                    <FormField
                      control={form.control}
                      name="trackingNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tracking Number</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter tracking number"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="shipped">Shipped</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="carrierId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Carrier</FormLabel>
                        <Select
                          onValueChange={(value) =>
                            field.onChange(parseInt(value))
                          }
                          defaultValue={field.value?.toString()}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select carrier" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {carriers.map((carrier: ShippingCarrier) => (
                              <SelectItem
                                key={carrier.id}
                                value={carrier.id.toString()}
                              >
                                {carrier.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Add any notes..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsUpdateDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={updateShipmentMutation.isPending}
                    >
                      {updateShipmentMutation.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Update Shipment
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </Tabs>
      </div>
    </VendorLayout>
  );
}
