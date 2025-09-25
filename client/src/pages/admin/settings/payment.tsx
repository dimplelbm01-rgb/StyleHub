import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, CheckCircle2, CreditCard, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { PaymentGatewayForm } from "@/components/admin/payment-gateway-form";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

// Define TypeScript types for payment gateway
type PaymentGateway = {
  id: number;
  name: string;
  type: string;
  isActive: boolean;
  isDefault: boolean;
  config: Record<string, any>;
  testMode: boolean;
  createdAt: string;
  updatedAt: string;
};

const PaymentSettings = () => {
  const { toast } = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  const [currentGateway, setCurrentGateway] = useState<PaymentGateway | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Fetch payment gateways
  const {
    data: paymentGateways = [],
    isLoading,
    error,
    refetch,
  } = useQuery<PaymentGateway[]>({
    queryKey: ["/api/admin/payment-gateways"],
    queryFn: async () => {
      const response = await fetch("/api/admin/payment-gateways", {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch payment gateways: ${response.status}`);
      }
      
      return response.json();
    },
    staleTime: 60 * 1000,
    retry: 3,
    refetchOnWindowFocus: false,
  });

  // Set gateway as default
  const setDefaultMutation = useMutation({
    mutationFn: (id: number) =>
      apiRequest("POST", `/api/admin/payment-gateways/${id}/set-default`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payment-gateways"] });
      toast({
        title: "Default gateway updated",
        description: "The payment gateway has been set as default.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to set default gateway",
        variant: "destructive",
      });
    },
  });

  // Toggle gateway active status
  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      apiRequest("PUT", `/api/admin/payment-gateways/${id}`, {
        isActive,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payment-gateways"] });
      toast({
        title: "Gateway status updated",
        description: "The payment gateway status has been updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update gateway status",
        variant: "destructive",
      });
    },
  });

  // Delete gateway
  const deleteMutation = useMutation({
    mutationFn: (id: number) =>
      apiRequest("DELETE", `/api/admin/payment-gateways/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payment-gateways"] });
      toast({
        title: "Gateway deleted",
        description: "The payment gateway has been deleted.",
      });
      setDeleteDialogOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete gateway",
        variant: "destructive",
      });
    },
  });

  // Toggle test mode
  const toggleTestModeMutation = useMutation({
    mutationFn: ({ id, testMode }: { id: number; testMode: boolean }) =>
      apiRequest("PUT", `/api/admin/payment-gateways/${id}`, {
        testMode,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payment-gateways"] });
      toast({
        title: "Test mode updated",
        description: "The payment gateway test mode has been updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update test mode",
        variant: "destructive",
      });
    },
  });

  const handleAddGateway = () => {
    setCurrentGateway(null);
    setShowAddForm(true);
  };

  const handleEditGateway = (gateway: PaymentGateway) => {
    setCurrentGateway(gateway);
    setShowAddForm(true);
  };

  const handleDeleteGateway = (gateway: PaymentGateway) => {
    setCurrentGateway(gateway);
    setDeleteDialogOpen(true);
  };

  const handleFormClose = () => {
    setShowAddForm(false);
    setCurrentGateway(null);
  };

  const groupByType = () => {
    const grouped: Record<string, PaymentGateway[]> = {
      stripe: [],
      paypal: [],
      razorpay: [],
      flutterwave: [],
    };

    paymentGateways.forEach((gateway) => {
      if (grouped[gateway.type]) {
        grouped[gateway.type].push(gateway);
      } else {
        grouped[gateway.type] = [gateway];
      }
    });

    return grouped;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Failed to load payment gateways. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  const groupedGateways = groupByType();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Payment Gateway Settings</h1>
          <p className="text-muted-foreground mt-2">
            Configure and manage payment gateways for your store
          </p>
        </div>
        <Button onClick={handleAddGateway}>
          <Plus className="mr-2 h-4 w-4" /> Add Gateway
        </Button>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="stripe">Stripe</TabsTrigger>
          <TabsTrigger value="paypal">PayPal</TabsTrigger>
          <TabsTrigger value="razorpay">Razorpay</TabsTrigger>
          <TabsTrigger value="flutterwave">Flutterwave</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4 mt-6">
          {paymentGateways.length === 0 ? (
            <div className="text-center py-10 border rounded-lg bg-background">
              <CreditCard className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium">No payment gateways configured</h3>
              <p className="text-muted-foreground mt-2 mb-4">
                Add a payment gateway to start accepting payments
              </p>
              <Button onClick={handleAddGateway}>
                <Plus className="mr-2 h-4 w-4" /> Add Gateway
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {paymentGateways.map((gateway) => (
                <GatewayCard
                  key={gateway.id}
                  gateway={gateway}
                  onEdit={handleEditGateway}
                  onDelete={handleDeleteGateway}
                  onSetDefault={setDefaultMutation.mutate}
                  onToggleActive={toggleActiveMutation.mutate}
                  onToggleTestMode={toggleTestModeMutation.mutate}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {Object.keys(groupedGateways).map((type) => (
          <TabsContent key={type} value={type} className="space-y-4 mt-6">
            {groupedGateways[type].length === 0 ? (
              <div className="text-center py-10 border rounded-lg bg-background">
                <CreditCard className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium">No {type} gateways configured</h3>
                <p className="text-muted-foreground mt-2 mb-4">
                  Add a {type} gateway to start accepting payments
                </p>
                <Button onClick={handleAddGateway}>
                  <Plus className="mr-2 h-4 w-4" /> Add Gateway
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {groupedGateways[type].map((gateway) => (
                  <GatewayCard
                    key={gateway.id}
                    gateway={gateway}
                    onEdit={handleEditGateway}
                    onDelete={handleDeleteGateway}
                    onSetDefault={setDefaultMutation.mutate}
                    onToggleActive={toggleActiveMutation.mutate}
                    onToggleTestMode={toggleTestModeMutation.mutate}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      {showAddForm && (
        <PaymentGatewayForm
          gateway={currentGateway}
          onClose={handleFormClose}
        />
      )}

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Payment Gateway</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the {currentGateway?.name} payment gateway? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => currentGateway && deleteMutation.mutate(currentGateway.id)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

type GatewayCardProps = {
  gateway: PaymentGateway;
  onEdit: (gateway: PaymentGateway) => void;
  onDelete: (gateway: PaymentGateway) => void;
  onSetDefault: (id: number) => void;
  onToggleActive: (data: { id: number; isActive: boolean }) => void;
  onToggleTestMode: (data: { id: number; testMode: boolean }) => void;
};

const GatewayCard = ({
  gateway,
  onEdit,
  onDelete,
  onSetDefault,
  onToggleActive,
  onToggleTestMode,
}: GatewayCardProps) => {
  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="flex items-center">
              {gateway.name}
              {gateway.isDefault && (
                <Badge variant="secondary" className="ml-2">
                  Default
                </Badge>
              )}
            </CardTitle>
            <CardDescription className="capitalize">
              {gateway.type} Gateway
            </CardDescription>
          </div>
          <div className="flex items-center space-x-1">
            <Switch
              id={`active-${gateway.id}`}
              checked={gateway.isActive}
              onCheckedChange={(checked) =>
                onToggleActive({ id: gateway.id, isActive: checked })
              }
            />
            <Label htmlFor={`active-${gateway.id}`} className="ml-2 text-xs">
              {gateway.isActive ? "Active" : "Inactive"}
            </Label>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Test Mode</span>
            <div className="flex items-center">
              <Switch
                id={`test-${gateway.id}`}
                checked={gateway.testMode}
                onCheckedChange={(checked) =>
                  onToggleTestMode({ id: gateway.id, testMode: checked })
                }
              />
              <Label htmlFor={`test-${gateway.id}`} className="ml-2 text-xs">
                {gateway.testMode ? "Enabled" : "Disabled"}
              </Label>
            </div>
          </div>
          
          <Separator className="my-2" />
          
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Status</span>
            <span className="flex items-center">
              {gateway.isActive ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-green-500 mr-1" />
                  <span>Ready to accept payments</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 text-amber-500 mr-1" />
                  <span>Inactive</span>
                </>
              )}
            </span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={() => onEdit(gateway)}>
            Edit
          </Button>
          {!gateway.isDefault && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSetDefault(gateway.id)}
            >
              Set as Default
            </Button>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="text-destructive hover:text-destructive"
          onClick={() => onDelete(gateway)}
          disabled={gateway.isDefault}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
};

export default PaymentSettings;
