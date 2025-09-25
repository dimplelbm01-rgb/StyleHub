import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CommissionSettings, CommissionHistory, Vendor } from "@shared/schema";
import { formatDate } from "@/lib/utils";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  FormField, 
  FormLabel, 
  FormInput, 
  FormTextarea,
  FormError, 
  FormHelp 
} from "@/components/ui/form-field";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Plus, History, Settings, Percent } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";


const CommissionSettingsPage: React.FC = () => {
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVendorId, setSelectedVendorId] = useState<string>("");
  const [commissionRate, setCommissionRate] = useState("");
  const [reason, setReason] = useState("");

  // Fetch commission settings
  const { data: commissionSettings = [], isLoading: settingsLoading } = useQuery<CommissionSettings[]>({
    queryKey: ["/api/admin/commission-settings"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Fetch commission history
  const { data: commissionHistory = [], isLoading: historyLoading } = useQuery<CommissionHistory[]>({
    queryKey: ["/api/admin/commission-history"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Fetch vendors
  const { data: vendors = [], isLoading: vendorsLoading } = useQuery<Vendor[]>({
    queryKey: ["/api/admin/vendors"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Update commission mutation
  const updateCommissionMutation = useMutation({
    mutationFn: async (data: { vendorId?: number; commissionRate: number; reason: string }) => {
      return apiRequest("POST", "/api/admin/commission-settings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/commission-settings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/commission-history"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/vendors"] });
      setIsModalOpen(false);
      setSelectedVendorId("");
      setCommissionRate("");
      setReason("");
      toast({
        title: "Commission updated",
        description: "Commission rate has been updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to update commission: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!commissionRate || isNaN(parseFloat(commissionRate))) {
      toast({
        title: "Invalid input",
        description: "Please enter a valid commission rate",
        variant: "destructive",
      });
      return;
    }

    const rate = parseFloat(commissionRate);
    if (rate < 0 || rate > 100) {
      toast({
        title: "Invalid range",
        description: "Commission rate must be between 0 and 100",
        variant: "destructive",
      });
      return;
    }

    updateCommissionMutation.mutate({
      vendorId: selectedVendorId && selectedVendorId !== "global" ? parseInt(selectedVendorId) : undefined,
      commissionRate: rate,
      reason: reason.trim() || "Commission rate update",
    });
  };

  const getVendorName = (vendorId: number | null) => {
    if (!vendorId) return "Global Default";
    const vendor = vendors.find(v => v.id === vendorId);
    return vendor?.name || `Vendor #${vendorId}`;
  };

  const getCurrentCommissionRate = (vendorId: number | null) => {
    const setting = commissionSettings.find(s => s.vendorId === vendorId && s.isActive);
    return setting?.commissionRate;
  };

  const activeGlobalSetting = commissionSettings.find(s => s.vendorId === null && s.isActive);
  const activeVendorSettings = commissionSettings.filter(s => s.vendorId !== null && s.isActive);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Commission Settings</h1>
          <p className="text-muted-foreground">
            Manage commission rates for vendors and track historical changes
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Update Commission
        </Button>
      </div>

      <Tabs defaultValue="current" className="space-y-4">
        <TabsList>
          <TabsTrigger value="current" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Current Settings
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="current" className="space-y-4">
          {/* Global Commission Rate */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Percent className="h-5 w-5" />
                Global Commission Rate
              </CardTitle>
              <CardDescription>
                Default commission rate applied to all vendors unless overridden
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                {activeGlobalSetting?.commissionRate || 0}%
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {activeGlobalSetting ? `Last updated: ${formatDate(activeGlobalSetting.createdAt)}` : "No global rate set"}
              </p>
            </CardContent>
          </Card>

          {/* Vendor-Specific Rates */}
          <Card>
            <CardHeader>
              <CardTitle>Vendor-Specific Commission Rates</CardTitle>
              <CardDescription>
                Custom commission rates for individual vendors
              </CardDescription>
            </CardHeader>
            <CardContent>
              {settingsLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : activeVendorSettings.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vendor</TableHead>
                      <TableHead>Commission Rate</TableHead>
                      <TableHead>Effective From</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeVendorSettings.map((setting) => (
                      <TableRow key={setting.id}>
                        <TableCell className="font-medium">
                          {getVendorName(setting.vendorId)}
                        </TableCell>
                        <TableCell>
                          <div className="text-lg font-semibold">{setting.commissionRate}%</div>
                        </TableCell>
                        <TableCell>{formatDate(setting.effectiveFrom)}</TableCell>
                        <TableCell>{setting.reason || "No reason provided"}</TableCell>
                        <TableCell>
                          <Badge variant="default">Active</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No vendor-specific commission rates set
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Commission Change History</CardTitle>
              <CardDescription>
                Historical record of all commission rate changes
              </CardDescription>
            </CardHeader>
            <CardContent>
              {historyLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : commissionHistory.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vendor</TableHead>
                      <TableHead>Old Rate</TableHead>
                      <TableHead>New Rate</TableHead>
                      <TableHead>Change Date</TableHead>
                      <TableHead>Reason</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {commissionHistory.map((history) => (
                      <TableRow key={history.id}>
                        <TableCell className="font-medium">
                          {getVendorName(history.vendorId)}
                        </TableCell>
                        <TableCell>
                          {history.oldRate ? `${history.oldRate}%` : "N/A"}
                        </TableCell>
                        <TableCell>
                          <div className="text-lg font-semibold text-primary">
                            {history.newRate}%
                          </div>
                        </TableCell>
                        <TableCell>{formatDate(history.changeDate)}</TableCell>
                        <TableCell>{history.changeReason || "No reason provided"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No commission history available
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Update Commission Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Update Commission Rate</DialogTitle>
            <DialogDescription>
              Set a new commission rate. This will not affect past transactions.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="vendor">Vendor (Optional)</Label>
              <Select value={selectedVendorId} onValueChange={setSelectedVendorId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select vendor or leave empty for global rate" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="global">Global Default Rate</SelectItem>
                  {vendors.map((vendor) => (
                    <SelectItem key={vendor.id} value={vendor.id.toString()}>
                      {vendor.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="rate">Commission Rate (%)</Label>
              <Input
                id="rate"
                type="number"
                min="0"
                max="100"
                step="0.01"
                placeholder="Enter commission rate (0-100)"
                value={commissionRate}
                onChange={(e) => setCommissionRate(e.target.value)}
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="reason">Reason for Change</Label>
              <Textarea
                id="reason"
                placeholder="Enter reason for commission change..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              disabled={updateCommissionMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={updateCommissionMutation.isPending}
            >
              {updateCommissionMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Commission"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CommissionSettingsPage;