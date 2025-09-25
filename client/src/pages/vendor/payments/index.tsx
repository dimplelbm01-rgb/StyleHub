import { useState } from "react";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Info,
  Package,
  Eye,
  Calendar,
  CreditCard,
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import VendorLayout from "../layout";

interface VendorEarning {
  id: number;
  orderId: number;
  productId: number;
  grossAmount: number;
  commissionRate: number;
  commissionAmount: number;
  netAmount: number;
  status: string;
  earnedAt: string;
}

interface DetailedVendorEarning {
  id: number;
  orderId: number;
  productId: number;
  productName: string;
  productImage: string;
  grossAmount: number;
  commissionRate: number;
  commissionAmount: number;
  netAmount: number;
  status: string;
  earnedAt: string;
  orderStatus: string;
  orderDate: string;
  orderTotal: number;
  paymentStatus: string;
  quantity: number;
  unitPrice: number;
  paymentMethod: string;
  transactionId: string;
  adminCut: number;
  vendorEarning: number;
  deliveredAt: string | null;
}

interface VendorPayout {
  id: number;
  payoutPeriodStart: string;
  payoutPeriodEnd: string;
  totalEarnings: number;
  totalCommission: number;
  payoutAmount: number;
  status: string;
  paymentMethod: string;
  transactionReference?: string;
  notes?: string;
  processedAt?: string;
  createdAt: string;
}

export default function VendorPayments() {
  const [payoutDialogOpen, setPayoutDialogOpen] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState("");
  const [payoutNotes, setPayoutNotes] = useState("");
  const [earningsFilter, setEarningsFilter] = useState("all");
  const [payoutsFilter, setPayoutsFilter] = useState("all");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch vendor earnings
  const { data: earnings = [], isLoading: earningsLoading } = useQuery({
    queryKey: ["/api/vendor/earnings", earningsFilter],
    queryFn: () => {
      const url =
        earningsFilter === "all"
          ? "/api/vendor/earnings?limit=50"
          : `/api/vendor/earnings?status=${earningsFilter}&limit=50`;
      return apiRequest("GET", url).then((res) => res.json());
    },
  });

  // Fetch detailed vendor earnings with order and product information
  const { data: detailedEarnings = [], isLoading: detailedEarningsLoading } =
    useQuery({
      queryKey: ["/api/vendor/earnings/detailed"],
      queryFn: () =>
        apiRequest("GET", "/api/vendor/earnings/detailed?limit=50").then(
          (res) => res.json(),
        ),
    });

  // Fetch vendor payouts
  const { data: payouts = [], isLoading: payoutsLoading } = useQuery({
    queryKey: ["/api/vendor/payouts", payoutsFilter],
    queryFn: () => {
      const url =
        payoutsFilter === "all"
          ? "/api/vendor/payouts?limit=50"
          : `/api/vendor/payouts?status=${payoutsFilter}&limit=50`;
      return apiRequest("GET", url).then((res) => res.json());
    },
  });

  // Fetch vendor profile to get minimum payout amount
  const { data: vendorProfile } = useQuery({
    queryKey: ["/api/vendor/profile"],
    queryFn: () =>
      apiRequest("GET", "/api/vendor/profile").then((res) => res.json()),
  });

  // Calculate available balance
  const availableBalance = earnings
    .filter((earning: VendorEarning) => earning.status === "available")
    .reduce(
      (total: number, earning: VendorEarning) => total + earning.netAmount,
      0,
    );

  // Calculate total earnings
  const totalEarnings = earnings.reduce(
    (total: number, earning: VendorEarning) => total + earning.netAmount,
    0,
  );

  // Calculate pending payouts
  const pendingPayouts = payouts
    .filter((payout: VendorPayout) => payout.status === "pending")
    .reduce(
      (total: number, payout: VendorPayout) => total + payout.payoutAmount,
      0,
    );

  // Payout request mutation
  const payoutMutation = useMutation({
    mutationFn: (data: { amount: number; notes?: string }) =>
      apiRequest("POST", "/api/vendor/payout-request", data),
    onSuccess: () => {
      toast({
        title: "Payout Request Submitted",
        description: "Your payout request has been submitted for processing.",
      });
      setPayoutDialogOpen(false);
      setPayoutAmount("");
      setPayoutNotes("");
      queryClient.invalidateQueries({ queryKey: ["/api/vendor/payouts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/vendor/earnings"] });
    },
    onError: (error: any) => {
      toast({
        title: "Payout Request Failed",
        description: error.message || "Failed to submit payout request",
        variant: "destructive",
      });
    },
  });

  const handlePayoutRequest = () => {
    const amount = parseFloat(payoutAmount);
    const minimumPayoutAmount = vendorProfile?.minimumPayoutAmount || 50;

    if (!amount || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid payout amount",
        variant: "destructive",
      });
      return;
    }

    if (amount < minimumPayoutAmount) {
      toast({
        title: "Amount Too Low",
        description: `Minimum payout amount is ₹${minimumPayoutAmount}`,
        variant: "destructive",
      });
      return;
    }

    if (amount > availableBalance) {
      toast({
        title: "Insufficient Balance",
        description: "Payout amount exceeds available balance",
        variant: "destructive",
      });
      return;
    }

    payoutMutation.mutate({
      amount,
      notes: payoutNotes || undefined,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Completed
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="secondary">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="destructive">
            <XCircle className="w-3 h-3 mr-1" />
            Failed
          </Badge>
        );
      case "available":
        return (
          <Badge variant="default" className="bg-blue-100 text-blue-800">
            Available
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <VendorLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Payments & Earnings
            </h1>
            <p className="text-muted-foreground">
              Manage your earnings and payout requests
            </p>
          </div>
          <Dialog open={payoutDialogOpen} onOpenChange={setPayoutDialogOpen}>
            <DialogTrigger asChild>
              <Button disabled={availableBalance <= 0}>
                <DollarSign className="w-4 h-4 mr-2" />
                Request Payout
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request Payout</DialogTitle>
                <DialogDescription>
                  Submit a payout request for your available earnings from
                  delivered orders only. Available balance: ₹
                  {availableBalance.toFixed(2)} | Minimum amount: ₹
                  {vendorProfile?.minimumPayoutAmount || 50}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="payout-amount">Payout Amount (₹)</Label>
                  <Input
                    id="payout-amount"
                    type="number"
                    step="0.01"
                    max={availableBalance}
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    placeholder="Enter amount"
                  />
                </div>
                <div>
                  <Label htmlFor="payout-notes">Notes (Optional)</Label>
                  <Textarea
                    id="payout-notes"
                    value={payoutNotes}
                    onChange={(e) => setPayoutNotes(e.target.value)}
                    placeholder="Add any notes for this payout request..."
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setPayoutDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handlePayoutRequest}
                  disabled={payoutMutation.isPending}
                >
                  {payoutMutation.isPending
                    ? "Submitting..."
                    : "Submit Request"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Available Balance
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ₹{availableBalance.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">
                From delivered orders only
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Earnings
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ₹{totalEarnings.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">All time earnings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Pending Payouts
              </CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ₹{pendingPayouts.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">Being processed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Commission Rate
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {earnings.length > 0
                  ? `${earnings[0].commissionRate || 15}%`
                  : "15%"}
              </div>
              <p className="text-xs text-muted-foreground">
                Platform commission
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Important Notice about Delivered Orders */}
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            <strong>Important:</strong> Payouts are only available for earnings
            from delivered orders. Orders that are pending, processing, or
            shipped are not eligible for payout requests until they are marked
            as delivered.
          </AlertDescription>
        </Alert>

        {/* Tabs for Earnings and Payouts */}
        <Tabs defaultValue="earnings" className="space-y-4">
          <TabsList>
            {/* <TabsTrigger value="detailed">Delivery Details</TabsTrigger> */}
            <TabsTrigger value="earnings">Earnings History</TabsTrigger>
            <TabsTrigger value="payouts">Payout Requests</TabsTrigger>
          </TabsList>

          <TabsContent value="earnings" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Earnings History</CardTitle>
                    <CardDescription>
                      Your earnings from completed orders
                    </CardDescription>
                  </div>
                  <Select
                    value={earningsFilter}
                    onValueChange={setEarningsFilter}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Earnings</SelectItem>
                      <SelectItem value="available">Available</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="paid">Paid Out</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                {earningsLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
                  </div>
                ) : earnings.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Gross Amount</TableHead>
                        <TableHead>Commission</TableHead>
                        <TableHead>Net Earnings</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {earnings.map((earning: VendorEarning) => (
                        <TableRow key={earning.id}>
                          <TableCell className="font-medium">
                            #{earning.orderId}
                          </TableCell>
                          <TableCell>
                            ₹{earning.grossAmount.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            ₹{earning.commissionAmount.toFixed(2)} (
                            {earning.commissionRate}%)
                          </TableCell>
                          <TableCell className="font-medium">
                            ₹{earning.netAmount.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(earning.status)}
                          </TableCell>
                          <TableCell>
                            {new Date(earning.earnedAt).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No earnings found. Start selling to see your earnings here.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payouts" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Payout Requests</CardTitle>
                    <CardDescription>
                      Your payout request history and status
                    </CardDescription>
                  </div>
                  <Select
                    value={payoutsFilter}
                    onValueChange={setPayoutsFilter}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Payouts</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                {payoutsLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
                  </div>
                ) : payouts.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Payout ID</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Transaction Ref</TableHead>
                        <TableHead>Requested</TableHead>
                        <TableHead>Processed</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payouts.map((payout: VendorPayout) => (
                        <TableRow key={payout.id}>
                          <TableCell className="font-medium">
                            #{payout.id}
                          </TableCell>
                          <TableCell className="font-medium">
                            ₹{payout.payoutAmount.toFixed(2)}
                          </TableCell>
                          <TableCell className="capitalize">
                            {payout.paymentMethod.replace("_", " ")}
                          </TableCell>
                          <TableCell>{getStatusBadge(payout.status)}</TableCell>
                          <TableCell className="font-mono text-sm">
                            {payout.transactionReference || "-"}
                          </TableCell>
                          <TableCell>
                            {new Date(payout.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            {payout.processedAt
                              ? new Date(
                                  payout.processedAt,
                                ).toLocaleDateString()
                              : "-"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No payout requests found. Request your first payout when you
                    have available earnings.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </VendorLayout>
  );
}
