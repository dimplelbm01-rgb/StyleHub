import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import {
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  Play,
  Ban,
  FileSpreadsheet,
} from "lucide-react";
import { useRegional } from "@/contexts/regional-context";

interface VendorPayout {
  id: number;
  vendorId: number;
  vendor?: {
    id: number;
    name: string;
    email: string;
    // Simplified bank details from vendor's profile form
    bankName?: string;
    accountNumber?: string;
    accountHolderName?: string;
    IFSCCode?: string;
  };
  payoutPeriodStart: string;
  payoutPeriodEnd: string;
  totalEarnings: number;
  totalCommission: number;
  payoutAmount: number;
  status: string;
  paymentMethod: string;
  transactionReference?: string;
  notes?: string;
  processedBy?: number;
  processedAt?: string;
  createdAt: string;
}

interface PayoutStats {
  totalPending: number;
  totalProcessing: number;
  totalCompleted: number;
  totalPendingAmount: number;
  totalProcessingAmount: number;
  totalCompletedAmount: number;
}

export default function AdminPayouts() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedPayout, setSelectedPayout] = useState<VendorPayout | null>(
    null,
  );
  const [processDialogOpen, setProcessDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [transactionRef, setTransactionRef] = useState("");
  const [processNotes, setProcessNotes] = useState("");

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { formatCurrency } = useRegional();

  // Fetch payout requests
  const { data: payouts = [], isLoading: payoutsLoading } = useQuery({
    queryKey: ["/api/admin/payouts", statusFilter],
    queryFn: async () => {
      const url =
        statusFilter === "all"
          ? "/api/admin/payouts?limit=100"
          : `/api/admin/payouts?status=${statusFilter}&limit=100`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch payouts");
      return response.json();
    },
  });

  // Calculate stats
  const stats: PayoutStats = payouts.reduce(
    (acc: PayoutStats, payout: VendorPayout) => {
      switch (payout.status) {
        case "pending":
          acc.totalPending++;
          acc.totalPendingAmount += payout.payoutAmount;
          break;
        case "processing":
          acc.totalProcessing++;
          acc.totalProcessingAmount += payout.payoutAmount;
          break;
        case "completed":
          acc.totalCompleted++;
          acc.totalCompletedAmount += payout.payoutAmount;
          break;
      }
      return acc;
    },
    {
      totalPending: 0,
      totalProcessing: 0,
      totalCompleted: 0,
      totalPendingAmount: 0,
      totalProcessingAmount: 0,
      totalCompletedAmount: 0,
    },
  );

  // Process payout mutation
  const processPayoutMutation = useMutation({
    mutationFn: async (data: {
      payoutId: number;
      action: "approve" | "reject";
      transactionReference?: string;
      notes?: string;
    }) => {
      const response = await fetch(
        `/api/admin/payouts/${data.payoutId}/process`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
      );
      if (!response.ok) throw new Error("Failed to process payout");
      return response.json();
    },
    onSuccess: (_, variables) => {
      toast({
        title: "Payout Processed",
        description: `Payout has been ${variables.action === "approve" ? "approved" : "rejected"} successfully.`,
      });
      setProcessDialogOpen(false);
      setTransactionRef("");
      setProcessNotes("");
      setSelectedPayout(null);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payouts"] });
    },
    onError: (error: any) => {
      toast({
        title: "Processing Failed",
        description: error.message || "Failed to process payout",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "processing":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "failed":
        return "bg-red-100 text-red-800";
      case "cancelled":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4" />;
      case "processing":
        return <AlertCircle className="h-4 w-4" />;
      case "completed":
        return <CheckCircle className="h-4 w-4" />;
      case "failed":
        return <XCircle className="h-4 w-4" />;
      case "cancelled":
        return <Ban className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const handleViewPayout = (payout: VendorPayout) => {
    setSelectedPayout(payout);
    setViewDialogOpen(true);
  };

  const handleProcessPayout = (payout: VendorPayout) => {
    setSelectedPayout(payout);
    setProcessDialogOpen(true);
  };

  const handleApprove = () => {
    if (!selectedPayout) return;
    processPayoutMutation.mutate({
      payoutId: selectedPayout.id,
      action: "approve",
      transactionReference: transactionRef,
      notes: processNotes,
    });
  };

  const handleReject = () => {
    if (!selectedPayout) return;
    processPayoutMutation.mutate({
      payoutId: selectedPayout.id,
      action: "reject",
      notes: processNotes,
    });
  };

  const exportToExcel = () => {
    if (payouts.length === 0) {
      toast({
        title: "No Data",
        description: "No payout data available to export.",
        variant: "destructive",
      });
      return;
    }

    const csvContent = [
      [
        "Request ID",
        "Vendor Name",
        "Vendor Email",
        "Amount",
        "Period Start",
        "Period End",
        "Status",
        "Payment Method",
        "Bank Name",
        "Account Holder Name",
        "Account Number",
        "IFSC Code",
        "Date Requested",
        "Transaction Reference",
        "Notes",
      ],
      ...payouts.map((payout: VendorPayout) => [
        `#${payout.id}`,
        payout.vendor?.name || `Vendor ${payout.vendorId}`,
        payout.vendor?.email || "",
        payout.payoutAmount.toString(),
        format(new Date(payout.payoutPeriodStart), "yyyy-MM-dd"),
        format(new Date(payout.payoutPeriodEnd), "yyyy-MM-dd"),
        payout.status,
        payout.paymentMethod.replace("_", " ").toUpperCase(),
        payout.vendor?.bankName || "N/A",
        payout.vendor?.accountHolderName || "N/A",
        payout.vendor?.accountNumber || "N/A",
        payout.vendor?.IFSCCode || "N/A",
        format(new Date(payout.createdAt), "yyyy-MM-dd"),
        payout.transactionReference || "N/A",
        payout.notes || "N/A",
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `payout-requests-${format(new Date(), "yyyy-MM-dd")}.csv`,
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export Successful",
      description: "Payout data has been exported to CSV file.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Payout Management</h1>
          <p className="text-muted-foreground">
            Manage vendor payout requests and transactions
          </p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Pending Requests
                </p>
                <p className="text-2xl font-bold">{stats.totalPending}</p>
                <p className="text-sm text-muted-foreground">
                  {formatCurrency(stats.totalPendingAmount)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <AlertCircle className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Processing</p>
                <p className="text-2xl font-bold">{stats.totalProcessing}</p>
                <p className="text-sm text-muted-foreground">
                  {formatCurrency(stats.totalProcessingAmount)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{stats.totalCompleted}</p>
                <p className="text-sm text-muted-foreground">
                  {formatCurrency(stats.totalCompletedAmount)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payout Requests Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Payout Requests</CardTitle>
              <CardDescription>
                Review and process vendor payout requests
              </CardDescription>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={exportToExcel}
                className="flex items-center gap-2"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Export Excel
              </Button>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Requests</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {payoutsLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : payouts.length === 0 ? (
            <div className="text-center py-8">
              <DollarSign className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No payout requests</h3>
              <p className="text-muted-foreground">
                {statusFilter === "all"
                  ? "No payout requests found."
                  : `No ${statusFilter} payout requests found.`}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request ID</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Bank Name</TableHead>
                  <TableHead>Account Holder</TableHead>
                  <TableHead>Account Number</TableHead>
                  <TableHead>IFSC Code</TableHead>
                  <TableHead>Date Requested</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payouts.map((payout: VendorPayout) => (
                  <TableRow key={payout.id}>
                    <TableCell className="font-medium">#{payout.id}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {payout.vendor?.name || `Vendor ${payout.vendorId}`}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {payout.vendor?.email || ""}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(payout.payoutAmount)}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <p>
                          {format(new Date(payout.payoutPeriodStart), "MMM dd")}
                        </p>
                        <p className="text-muted-foreground">
                          to{" "}
                          {format(
                            new Date(payout.payoutPeriodEnd),
                            "MMM dd, yyyy",
                          )}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(payout.status)}>
                        <div className="flex items-center gap-1">
                          {getStatusIcon(payout.status)}
                          {payout.status.charAt(0).toUpperCase() +
                            payout.status.slice(1)}
                        </div>
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {payout.paymentMethod.replace("_", " ").toUpperCase()}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {payout.vendor?.bankName || (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {payout.vendor?.accountHolderName || (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {payout.vendor?.accountNumber ? (
                          <span className="font-mono">
                            {payout.vendor.accountNumber}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {payout.vendor?.IFSCCode || (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {format(new Date(payout.createdAt), "MMM dd, yyyy")}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewPayout(payout)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {payout.status === "pending" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleProcessPayout(payout)}
                          >
                            <Play className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* View Payout Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Payout Request Details</DialogTitle>
            <DialogDescription>
              Review the complete details of this payout request
            </DialogDescription>
          </DialogHeader>
          {selectedPayout && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Request ID</Label>
                  <p className="text-sm">#{selectedPayout.id}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Status</Label>
                  <Badge className={getStatusColor(selectedPayout.status)}>
                    {selectedPayout.status.charAt(0).toUpperCase() +
                      selectedPayout.status.slice(1)}
                  </Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium">Vendor</Label>
                  <p className="text-sm">
                    {selectedPayout.vendor?.name ||
                      `Vendor ${selectedPayout.vendorId}`}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Email</Label>
                  <p className="text-sm">
                    {selectedPayout.vendor?.email || ""}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Payout Amount</Label>
                  <p className="text-sm font-bold">
                    {formatCurrency(selectedPayout.payoutAmount)}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Payment Method</Label>
                  <p className="text-sm">
                    {selectedPayout.paymentMethod
                      .replace("_", " ")
                      .toUpperCase()}
                  </p>
                </div>
              </div>

              {selectedPayout.vendor && (
                <div>
                  <Label className="text-sm font-medium">
                    Bank Details (From Vendor Profile)
                  </Label>
                  <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <p>
                        <strong>Bank Name:</strong>{" "}
                        {selectedPayout.vendor.bankName || "Not provided"}
                      </p>
                      <p>
                        <strong>Account Number:</strong>{" "}
                        {selectedPayout.vendor.accountNumber || "Not provided"}
                      </p>
                      <p>
                        <strong>IFSC Code:</strong>{" "}
                        {selectedPayout.vendor.IFSCCode || "Not provided"}
                      </p>
                      <p>
                        <strong>Account Holder:</strong>{" "}
                        {selectedPayout.vendor.accountHolderName ||
                          "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {selectedPayout.notes && (
                <div>
                  <Label className="text-sm font-medium">Notes</Label>
                  <p className="text-sm mt-1">{selectedPayout.notes}</p>
                </div>
              )}

              {selectedPayout.transactionReference && (
                <div>
                  <Label className="text-sm font-medium">
                    Transaction Reference
                  </Label>
                  <p className="text-sm mt-1">
                    {selectedPayout.transactionReference}
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Process Payout Dialog */}
      <Dialog open={processDialogOpen} onOpenChange={setProcessDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Process Payout Request</DialogTitle>
            <DialogDescription>
              Approve or reject this payout request
            </DialogDescription>
          </DialogHeader>
          {selectedPayout && (
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Payout Amount</Label>
                <p className="text-lg font-bold">
                  {formatCurrency(selectedPayout.payoutAmount)}
                </p>
              </div>
              <div>
                <Label htmlFor="transactionRef">
                  Transaction Reference (for approval)
                </Label>
                <Input
                  id="transactionRef"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  placeholder="Enter transaction reference number"
                />
              </div>
              <div>
                <Label htmlFor="processNotes">Processing Notes</Label>
                <Textarea
                  id="processNotes"
                  value={processNotes}
                  onChange={(e) => setProcessNotes(e.target.value)}
                  placeholder="Add any notes about this processing decision"
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setProcessDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReject}>
              Reject
            </Button>
            <Button onClick={handleApprove} disabled={!transactionRef.trim()}>
              Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}